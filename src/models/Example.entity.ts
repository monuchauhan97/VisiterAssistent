import { Entity, Column } from 'typeorm';
import { BaseEntity } from './Base.entity';

@Entity('examples')
export class Example extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;
}
