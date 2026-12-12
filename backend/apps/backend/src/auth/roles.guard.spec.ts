import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@app/common';
import { RolesGuard } from './roles.guard';

describe('RolesGuard', () => {
  let guard: RolesGuard;
  const mockReflector = {
    getAllAndOverride: jest.fn(),
  };

  const createMockContext = (role?: Role): ExecutionContext =>
    ({
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: () => ({
        getRequest: () => ({ user: role ? { role } : undefined }),
      }),
    }) as unknown as ExecutionContext;

  beforeEach(() => {
    jest.clearAllMocks();
    guard = new RolesGuard(mockReflector as unknown as Reflector);
  });

  it('should allow access when no roles metadata is defined', () => {
    mockReflector.getAllAndOverride.mockReturnValue(undefined);
    expect(guard.canActivate(createMockContext(Role.EMPLOYEE))).toBe(true);
  });

  it('should allow HRD when route requires HRD role', () => {
    mockReflector.getAllAndOverride.mockReturnValue([Role.HRD]);
    expect(guard.canActivate(createMockContext(Role.HRD))).toBe(true);
  });

  it('should deny EMPLOYEE when route requires HRD role', () => {
    mockReflector.getAllAndOverride.mockReturnValue([Role.HRD]);
    expect(guard.canActivate(createMockContext(Role.EMPLOYEE))).toBe(false);
  });
});
