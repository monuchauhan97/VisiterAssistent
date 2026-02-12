import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class CreateVisitorPermissionsTable1708186400000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'visitor_permissions',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'visitor_card_id',
            type: 'uuid',
            isNullable: false,
            isUnique: true,
          },
          {
            name: 'allow_location_change',
            type: 'boolean',
            default: false,
            isNullable: false,
          },
          {
            name: 'allow_help_request',
            type: 'boolean',
            default: false,
            isNullable: false,
          },
          {
            name: 'allow_re_navigation',
            type: 'boolean',
            default: false,
            isNullable: false,
          },
          {
            name: 'allow_feedback',
            type: 'boolean',
            default: false,
            isNullable: false,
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
      'visitor_permissions',
      new TableForeignKey({
        columnNames: ['visitor_card_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'visitor_cards',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
        name: 'FK_VISITOR_PERMISSIONS_VISITOR_CARD_ID',
      })
    );

    // Create unique index on visitor_card_id (one-to-one relationship)
    await queryRunner.createIndex(
      'visitor_permissions',
      new TableIndex({
        name: 'IDX_VISITOR_PERMISSIONS_VISITOR_CARD_ID',
        columnNames: ['visitor_card_id'],
        isUnique: true,
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop index
    await queryRunner.dropIndex(
      'visitor_permissions',
      'IDX_VISITOR_PERMISSIONS_VISITOR_CARD_ID'
    );

    // Drop foreign key
    await queryRunner.dropForeignKey(
      'visitor_permissions',
      'FK_VISITOR_PERMISSIONS_VISITOR_CARD_ID'
    );

    // Drop table
    await queryRunner.dropTable('visitor_permissions');
  }
}
