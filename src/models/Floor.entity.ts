import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from './Base.entity';
import { Building } from './Building.entity';

@Entity('floors')
@Index(['buildingId', 'floorNumber'], { unique: true })
export class Floor extends BaseEntity {
  @Column({ type: 'uuid', name: 'building_id' })
  buildingId!: string;

  @ManyToOne(() => Building, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'building_id' })
  building!: Building;

  @Column({ type: 'integer', name: 'floor_number' })
  floorNumber!: number;

  @Column({ type: 'varchar', length: 255, name: 'floor_name' })
  floorName!: string;

  @Column({ type: 'varchar', length: 7, name: 'color_code', nullable: true })
  colorCode?: string;

  @Column({ type: 'boolean', default: false, name: 'is_sync' })
  isSync!: boolean;
}
