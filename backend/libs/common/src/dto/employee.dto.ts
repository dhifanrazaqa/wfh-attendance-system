import { IsBoolean, IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from "class-validator";
import { Role } from "../enums/role.enum";
import { PartialType } from "@nestjs/swagger"

export class CreateEmployeeDto {
    @IsString()
    @IsNotEmpty()
    nip: string;

    @IsEmail()
    email: string;

    @IsString()
    @MinLength(8)
    password: string;

    @IsString()
    @IsNotEmpty()
    fullName: string;

    @IsString()
    @IsNotEmpty()
    department: string;

    @IsString()
    @IsNotEmpty()
    position: string;

    @IsString()
    @IsNotEmpty()
    phone: string

    @IsString()
    @IsOptional()
    role?: Role;
}

export class UpdateEmployeeDto extends PartialType(CreateEmployeeDto) {

}

export class ToggleEmployeeStatusDto {
    @IsBoolean()
    isActive: boolean;
}