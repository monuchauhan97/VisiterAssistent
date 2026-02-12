import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class CreateHelpRequestsTable1708445600000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create enum type for help request status
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "help_request_status_enum" AS ENUM ('PENDING', 'IN_PROGRESS', 'RESOLVED', 'CANCELLED');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.createTable(
      new Table({
        name: 'help_requests',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'visit_session_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'message',
            type: 'text',
            isNullable: false,
          },
          {
            name: 'status',
            type: 'help_request_status_enum',
            default: "'PENDING'",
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
      'help_requests',
      new TableForeignKey({
        columnNames: ['visit_session_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'visit_sessions',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
        name: 'FK_HELP_REQUESTS_VISIT_SESSION_ID',
      })
    );

    // Create index on visit_session_id for faster lookups
    await queryRunner.createIndex(
      'help_requests',
      new TableIndex({
        name: 'IDX_HELP_REQUESTS_VISIT_SESSION_ID',
        columnNames: ['visit_session_id'],
      })
    );

    // Create index on status for faster filtering
    await queryRunner.createIndex(
      'help_requests',
      new TableIndex({
        name: 'IDX_HELP_REQUESTS_STATUS',
        columnNames: ['status'],
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.dropIndex('help_requests', 'IDX_HELP_REQUESTS_STATUS');
    await queryRunner.dropIndex(
      'help_requests',
      'IDX_HELP_REQUESTS_VISIT_SESSION_ID'
    );

    // Drop foreign key
    await queryRunner.dropForeignKey(
      'help_requests',
      'FK_HELP_REQUESTS_VISIT_SESSION_ID'
    );

    // Drop table
    await queryRunner.dropTable('help_requests');

    // Drop enum type
    await queryRunner.query(`DROP TYPE IF EXISTS "help_request_status_enum"`);
  }
}
