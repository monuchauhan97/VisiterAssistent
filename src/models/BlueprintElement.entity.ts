import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from './Base.entity';
import { Floor } from './Floor.entity';

export enum BlueprintElementType {
  ROOM = 'ROOM',
  OBJECT = 'OBJECT',
  CHECKPOINT = 'CHECKPOINT',
}

@Entity('blueprint_elements')
@Index(['floorId'])
export class BlueprintElement extends BaseEntity {
  @Column({ type: 'uuid', name: 'floor_id' })
  floorId!: string;

  @ManyToOne(() => Floor, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'floor_id' })
  floor!: Floor;

  @Column({
    type: 'enum',
    enum: BlueprintElementType,
  })
  type!: BlueprintElementType;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  x!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  y!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  width!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  height!: number;

  @Column({ type: 'boolean', default: false, name: 'is_landmark' })
  isLandmark!: boolean;

  @Column({ type: 'varchar', length: 255, name: 'qr_code_id', nullable: true })
  qrCodeId?: string;

  @Column({ type: 'boolean', default: false, name: 'is_sync' })
  isSync!: boolean;
}
