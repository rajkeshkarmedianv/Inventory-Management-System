/* eslint-disable @typescript-eslint/no-unused-vars */
import { IsOptional, IsEnum, IsBoolean, IsInt, Min } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { UserRole } from '../entities/user.entity';

export class FilterUserDto {
  @IsOptional()
  search?: string;

  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @IsOptional()
  @Transform(({ value }) => {
    // Handle undefined/null/empty
    if (value === undefined || value === null || value === '') {
      return undefined;
    }

    // If already boolean, return as-is
    if (typeof value === 'boolean') {
      return value;
    }

    // Handle string values - CRITICAL: check for "false" string explicitly
    if (typeof value === 'string') {
      const normalized = value.toLowerCase().trim();
      // Check for false FIRST (this is important!)
      if (normalized === 'false' || normalized === '0') {
        return false;
      }
      // Then check for true
      if (normalized === 'true' || normalized === '1') {
        return true;
      }
      // If string but not recognized, return undefined
      return undefined;
    }

    // Handle number values
    if (typeof value === 'number') {
      return value === 1 || value === 1.0;
    }

    // For any other value, return undefined
    return undefined;
  })
  // Remove @IsBoolean() validator - we handle validation in transform
  // The value will be boolean or undefined, which is valid for optional field
  isActive?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;
}
