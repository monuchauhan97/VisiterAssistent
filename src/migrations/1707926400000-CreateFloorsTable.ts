import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class CreateFloorsTable1707926400000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'floors',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'building_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'floor_number',
            type: 'integer',
            isNullable: false,
          },
          {
            name: 'floor_name',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'color_code',
            type: 'varchar',
            length: '7',
            isNullable: true,
          },
          {
            name: 'is_sync',
            type: 'boolean',
            default: false,
            isNullable: false,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
        ],
      }),
      true
    );

    // Create foreign key constraint
    await queryRunner.createForeignKey(
      'floors',
      new TableForeignKey({
        columnNames: ['building_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'buildings',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
        name: 'FK_FLOORS_BUILDING_ID',
      })
    );

    // Create index on building_id for faster lookups
    await queryRunner.createIndex(
      'floors',
      new TableIndex({
        name: 'IDX_FLOORS_BUILDING_ID',
        columnNames: ['building_id'],
      })
    );

    // Create unique constraint on building_id + floor_number to prevent duplicate floor numbers
    await queryRunner.createIndex(
      'floors',
      new TableIndex({
        name: 'IDX_FLOORS_BUILDING_FLOOR_NUMBER',
        columnNames: ['building_id', 'floor_number'],
        isUnique: true,
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.dropIndex(
      'floors',
      'IDX_FLOORS_BUILDING_FLOOR_NUMBER'
    );
    await queryRunner.dropIndex('floors', 'IDX_FLOORS_BUILDING_ID');

    // Drop foreign key
    await queryRunner.dropForeignKey('floors', 'FK_FLOORS_BUILDING_ID');

    // Drop table
    await queryRunner.dropTable('floors');
  }
}
