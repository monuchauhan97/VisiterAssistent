import { Entity, Column } from 'typeorm';
import { BaseEntity } from './Base.entity';

export enum UserRole {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
}

@Entity('users')
export class User extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email!: string;

  @Column({ type: 'varchar', length: 255, name: 'password_hash' })
  passwordHash!: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.ADMIN,
  })
  role!: UserRole;

  @Column({ type: 'boolean', default: false, name: 'is_sync' })
  isSync!: boolean;
}
