import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class CreateBlueprintElementsTable1708012800000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create enum type for blueprint element types
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "blueprint_element_type_enum" AS ENUM ('ROOM', 'OBJECT', 'CHECKPOINT');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.createTable(
      new Table({
        name: 'blueprint_elements',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'floor_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'type',
            type: 'blueprint_element_type_enum',
            isNullable: false,
          },
          {
            name: 'name',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'x',
            type: 'decimal',
            precision: 10,
            scale: 2,
            isNullable: false,
          },
          {
            name: 'y',
            type: 'decimal',
            precision: 10,
            scale: 2,
            isNullable: false,
          },
          {
            name: 'width',
            type: 'decimal',
            precision: 10,
            scale: 2,
            isNullable: false,
          },
          {
            name: 'height',
            type: 'decimal',
            precision: 10,
            scale: 2,
            isNullable: false,
          },
          {
            name: 'is_landmark',
            type: 'boolean',
            default: false,
            isNullable: false,
          },
          {
            name: 'qr_code_id',
            type: 'varchar',
            length: '255',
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
      'blueprint_elements',
      new TableForeignKey({
        columnNames: ['floor_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'floors',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
        name: 'FK_BLUEPRINT_ELEMENTS_FLOOR_ID',
      })
    );

    // Create index on floor_id for faster lookups
    await queryRunner.createIndex(
      'blueprint_elements',
      new TableIndex({
        name: 'IDX_BLUEPRINT_ELEMENTS_FLOOR_ID',
        columnNames: ['floor_id'],
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.dropIndex(
      'blueprint_elements',
      'IDX_BLUEPRINT_ELEMENTS_FLOOR_ID'
    );

    // Drop foreign key
    await queryRunner.dropForeignKey(
      'blueprint_elements',
      'FK_BLUEPRINT_ELEMENTS_FLOOR_ID'
    );

    // Drop table
    await queryRunner.dropTable('blueprint_elements');

    // Drop enum type
    await queryRunner.query(`DROP TYPE IF EXISTS "blueprint_element_type_enum"`);
  }
}
