export * from './types/index';

import {
  StudentFeeRecord,
  Test,
  TestMark,
  PlacementApplication,
  AttendanceStatus,
} from './types/index';

export type StudentFee = StudentFeeRecord;
export type ContinuousTest = Test;
export type StudentMark = TestMark;
export type { AttendanceStatus };
