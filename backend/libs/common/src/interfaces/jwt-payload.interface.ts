import { Role } from "../enums/role.enum";

export interface JwtPayload {
    sub: Number;
    email: String;
    role: Role;
    fullName: String;
}