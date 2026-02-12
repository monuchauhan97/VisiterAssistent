import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class CreateBuildingsTable1707840000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'buildings',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'owner_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'name',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'address',
            type: 'varchar',
            length: '500',
            isNullable: false,
          },
          {
            name: 'description',
            type: 'text',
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
      'buildings',
      new TableForeignKey({
        columnNames: ['owner_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE',
        name: 'FK_BUILDINGS_OWNER_ID',
      })
    );

    // Create index on owner_id for faster lookups
    await queryRunner.createIndex(
      'buildings',
      new TableIndex({
        name: 'IDX_BUILDINGS_OWNER_ID',
        columnNames: ['owner_id'],
      })
    );

    // Create index on name for search functionality
    await queryRunner.createIndex(
      'buildings',
      new TableIndex({
        name: 'IDX_BUILDINGS_NAME',
        columnNames: ['name'],
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.dropIndex('buildings', 'IDX_BUILDINGS_NAME');
    await queryRunner.dropIndex('buildings', 'IDX_BUILDINGS_OWNER_ID');

    // Drop foreign key
    await queryRunner.dropForeignKey('buildings', 'FK_BUILDINGS_OWNER_ID');

    // Drop table
    await queryRunner.dropTable('buildings');
  }
}
