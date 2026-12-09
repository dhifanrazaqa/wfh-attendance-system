import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
    UpdateDateColumn
 } from 'typeorm'
 import { Role } from '@app/common';

@Entity('employees')
export class Employee {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    nip: string;

    @Column({ unique: true })
    email: string;

    @Column({ name: 'password_hash', select: false })
    passwordHash: string;

    @Column({ name: 'full_name' })
    fullName: string;

    @Column()
    department: string;

    @Column()
    position: string;

    @Column()
    phone: string;

    @Column({ type: 'enum', enum: Role, default: Role.EMPLOYEE})
    role: Role;

    @Column({ name: 'is_active', default: true })
    isActive: boolean;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}