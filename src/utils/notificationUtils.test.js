import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

// ---------------------------------------------------------------------------
// Mock dependencies before importing the module under test
// ---------------------------------------------------------------------------

// Mock localStorage
const localStorageStore = {};
const localStorageMock = {
  getItem: vi.fn((key) => localStorageStore[key] ?? null),
  setItem: vi.fn((key, val) => { localStorageStore[key] = val; }),
  removeItem: vi.fn((key) => { delete localStorageStore[key]; }),
  clear: vi.fn(() => { Object.keys(localStorageStore).forEach(k => delete localStorageStore[k]); }),
};

// Mock deadlineUtils — getDaysUntil is imported inside notificationUtils
vi.mock('./deadlineUtils', () => ({
  getDaysUntil: vi.fn(),
}));

import { getDaysUntil } from './deadlineUtils';

import {
  shouldNotifyToday,
  markNotifiedToday,
  getNotificationForDeadline,
  runNotifications,
  requestNotificationPermission,
} from './notificationUtils';

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

const TODAY = '2026-06-10';

beforeEach(() => {
  // Wire localStorage mock
  vi.stubGlobal('localStorage', localStorageMock);
  localStorageMock.clear();

  // Fake today date
  vi.useFakeTimers();
  vi.setSystemTime(new Date(`${TODAY}T08:00:00`));

  vi.clearAllMocks();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

// ---------------------------------------------------------------------------
// shouldNotifyToday
// ---------------------------------------------------------------------------

describe('shouldNotifyToday', () => {
  it('returns true when deadlineId is not in log at all', () => {
    localStorageMock.getItem.mockReturnValueOnce(null);
    expect(shouldNotifyToday('dl-1')).toBe(true);
  });

  it('returns false when deadlineId was already notified today', () => {
    const log = { 'dl-1': TODAY };
    localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(log));
    expect(shouldNotifyToday('dl-1')).toBe(false);
  });

  it('returns true when deadlineId was notified on a previous day', () => {
    const log = { 'dl-1': '2026-06-09' }; // yesterday
    localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(log));
    expect(shouldNotifyToday('dl-1')).toBe(true);
  });

  it('returns true for a different deadline even if another was notified today', () => {
    const log = { 'dl-2': TODAY };
    localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(log));
    expect(shouldNotifyToday('dl-1')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// markNotifiedToday
// ---------------------------------------------------------------------------

describe('markNotifiedToday', () => {
  it('writes today\'s date under the deadlineId key', () => {
    localStorageMock.getItem.mockReturnValueOnce(null);
    markNotifiedToday('dl-5');
    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      'tether_notify_log',
      JSON.stringify({ 'dl-5': TODAY })
    );
  });

  it('preserves existing entries while adding the new one', () => {
    const existing = { 'dl-1': TODAY };
    localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(existing));
    markNotifiedToday('dl-2');
    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      'tether_notify_log',
      JSON.stringify({ 'dl-1': TODAY, 'dl-2': TODAY })
    );
  });
});

// ---------------------------------------------------------------------------
// getNotificationForDeadline
// ---------------------------------------------------------------------------

describe('getNotificationForDeadline', () => {
  function makeDeadline(overrides = {}) {
    return { id: 'dl-1', title: 'Submit report', dueDate: '2026-06-15', ...overrides };
  }

  it('returns null when deadline has already passed (days < 0)', () => {
    getDaysUntil.mockReturnValue(-1);
    expect(getNotificationForDeadline(makeDeadline())).toBeNull();
  });

  it('returns null when more than 5 days remain (days > 5)', () => {
    getDaysUntil.mockReturnValue(6);
    expect(getNotificationForDeadline(makeDeadline())).toBeNull();
  });

  it('returns 🚨 critical message for 0 days (due today)', () => {
    getDaysUntil.mockReturnValue(0);
    const result = getNotificationForDeadline(makeDeadline());
    expect(result).not.toBeNull();
    expect(result.title).toBe('🚨 Due today');
    expect(result.body).toContain('Submit report');
    expect(result.body).toContain('today');
  });

  it('returns ⚠️ urgent message for 1 day (due tomorrow)', () => {
    getDaysUntil.mockReturnValue(1);
    const result = getNotificationForDeadline(makeDeadline());
    expect(result).not.toBeNull();
    expect(result.title).toBe('⚠️ Due tomorrow');
    expect(result.body).toContain('tomorrow');
  });

  it('returns firm message for 3 days (2–4 range)', () => {
    getDaysUntil.mockReturnValue(3);
    const result = getNotificationForDeadline(makeDeadline());
    expect(result).not.toBeNull();
    expect(result.title).toBe("Don't forget");
    expect(result.body).toContain('3 days');
  });

  it('returns firm message for 2 days', () => {
    getDaysUntil.mockReturnValue(2);
    const result = getNotificationForDeadline(makeDeadline());
    expect(result.title).toBe("Don't forget");
  });

  it('returns firm message for 4 days', () => {
    getDaysUntil.mockReturnValue(4);
    const result = getNotificationForDeadline(makeDeadline());
    expect(result.title).toBe("Don't forget");
  });

  it('returns gentle heads-up message for exactly 5 days', () => {
    getDaysUntil.mockReturnValue(5);
    const result = getNotificationForDeadline(makeDeadline());
    expect(result).not.toBeNull();
    expect(result.title).toBe('Heads up');
    expect(result.body).toContain('5 days');
  });

  it('includes the deadline title in the body for every tier', () => {
    const deadline = makeDeadline({ title: 'HAPS Report' });
    [0, 1, 3, 5].forEach(days => {
      getDaysUntil.mockReturnValue(days);
      const result = getNotificationForDeadline(deadline);
      expect(result.body).toContain('HAPS Report');
    });
  });
});

// ---------------------------------------------------------------------------
// runNotifications
// ---------------------------------------------------------------------------

describe('runNotifications', () => {
  let NotificationMock;

  beforeEach(() => {
    // Minimal Notification constructor mock
    NotificationMock = vi.fn();
    NotificationMock.permission = 'granted';
    vi.stubGlobal('Notification', NotificationMock);
  });

  function makeDeadline(overrides = {}) {
    return {
      id: 'dl-1',
      title: 'Report',
      dueDate: '2026-06-11',
      done: false,
      ...overrides,
    };
  }

  it('does nothing when Notification is not in window', () => {
    vi.unstubAllGlobals();
    // Notification not defined in this scope
    const globalWithout = { ...globalThis };
    delete globalWithout.Notification;
    // Just verify runNotifications doesn't throw
    expect(() => runNotifications()).not.toThrow();
  });

  it('does nothing when permission is not granted', () => {
    NotificationMock.permission = 'default';
    runNotifications();
    expect(NotificationMock).not.toHaveBeenCalledOnce();
  });

  it('skips done deadlines', () => {
    const dl = makeDeadline({ done: true });
    localStorageMock.getItem.mockImplementation((key) => {
      if (key === 'tether_deadlines') return JSON.stringify([dl]);
      return null;
    });
    getDaysUntil.mockReturnValue(1);

    runNotifications();
    expect(NotificationMock).not.toHaveBeenCalled();
  });

  it('skips deadlines already notified today', () => {
    const dl = makeDeadline();
    localStorageMock.getItem.mockImplementation((key) => {
      if (key === 'tether_deadlines') return JSON.stringify([dl]);
      if (key === 'tether_notify_log') return JSON.stringify({ 'dl-1': TODAY });
      return null;
    });
    getDaysUntil.mockReturnValue(1);

    runNotifications();
    expect(NotificationMock).not.toHaveBeenCalled();
  });

  it('skips deadlines outside the urgency window (days > 5)', () => {
    const dl = makeDeadline();
    localStorageMock.getItem.mockImplementation((key) => {
      if (key === 'tether_deadlines') return JSON.stringify([dl]);
      return null;
    });
    getDaysUntil.mockReturnValue(10);

    runNotifications();
    expect(NotificationMock).not.toHaveBeenCalled();
  });

  it('fires a notification for an eligible deadline', () => {
    const dl = makeDeadline();
    localStorageMock.getItem.mockImplementation((key) => {
      if (key === 'tether_deadlines') return JSON.stringify([dl]);
      return null;
    });
    getDaysUntil.mockReturnValue(1);

    runNotifications();
    expect(NotificationMock).toHaveBeenCalledOnce();
    const [title, opts] = NotificationMock.mock.calls[0];
    expect(title).toBe('⚠️ Due tomorrow');
    expect(opts.body).toContain('Report');
    expect(opts.tag).toBe('deadline-dl-1');
  });

  it('calls markNotifiedToday (setItem) for eligible deadlines after firing', () => {
    const dl = makeDeadline();
    localStorageMock.getItem.mockImplementation((key) => {
      if (key === 'tether_deadlines') return JSON.stringify([dl]);
      return null;
    });
    getDaysUntil.mockReturnValue(0);

    runNotifications();
    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      'tether_notify_log',
      expect.stringContaining('dl-1')
    );
  });

  it('fires notifications for multiple eligible deadlines', () => {
    const dl1 = makeDeadline({ id: 'dl-1', title: 'Report A' });
    const dl2 = makeDeadline({ id: 'dl-2', title: 'Report B' });
    localStorageMock.getItem.mockImplementation((key) => {
      if (key === 'tether_deadlines') return JSON.stringify([dl1, dl2]);
      return null;
    });
    getDaysUntil.mockReturnValue(3);

    runNotifications();
    expect(NotificationMock).toHaveBeenCalledTimes(2);
  });

  it('only fires for deadlines that pass all gates', () => {
    const eligible   = makeDeadline({ id: 'eligible',  done: false });
    const doneDl     = makeDeadline({ id: 'done-dl',   done: true });
    const alreadyDl  = makeDeadline({ id: 'already',   done: false });

    localStorageMock.getItem.mockImplementation((key) => {
      if (key === 'tether_deadlines') return JSON.stringify([eligible, doneDl, alreadyDl]);
      if (key === 'tether_notify_log') return JSON.stringify({ 'already': TODAY });
      return null;
    });
    getDaysUntil.mockReturnValue(2);

    runNotifications();
    expect(NotificationMock).toHaveBeenCalledOnce();
    expect(NotificationMock.mock.calls[0][1].tag).toBe('deadline-eligible');
  });
});

// ---------------------------------------------------------------------------
// requestNotificationPermission
// ---------------------------------------------------------------------------

describe('requestNotificationPermission', () => {
  it('returns "unsupported" when Notification is not in window', async () => {
    // Remove Notification from global
    const origNotification = globalThis.Notification;
    delete globalThis.Notification;
    const result = await requestNotificationPermission();
    expect(result).toBe('unsupported');
    globalThis.Notification = origNotification;
  });

  it('returns "granted" immediately when permission is already granted', async () => {
    const MockN = vi.fn();
    MockN.permission = 'granted';
    MockN.requestPermission = vi.fn();
    vi.stubGlobal('Notification', MockN);

    const result = await requestNotificationPermission();
    expect(result).toBe('granted');
    expect(MockN.requestPermission).not.toHaveBeenCalled();
  });

  it('returns "denied" immediately when permission is already denied', async () => {
    const MockN = vi.fn();
    MockN.permission = 'denied';
    MockN.requestPermission = vi.fn();
    vi.stubGlobal('Notification', MockN);

    const result = await requestNotificationPermission();
    expect(result).toBe('denied');
    expect(MockN.requestPermission).not.toHaveBeenCalled();
  });

  it('calls requestPermission and returns result when permission is default', async () => {
    const MockN = vi.fn();
    MockN.permission = 'default';
    MockN.requestPermission = vi.fn().mockResolvedValue('granted');
    vi.stubGlobal('Notification', MockN);

    const result = await requestNotificationPermission();
    expect(MockN.requestPermission).toHaveBeenCalledOnce();
    expect(result).toBe('granted');
  });
});
