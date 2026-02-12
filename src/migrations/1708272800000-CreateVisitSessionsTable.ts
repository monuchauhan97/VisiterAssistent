import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class CreateVisitSessionsTable1708272800000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create enum type for visit session status
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "visit_session_status_enum" AS ENUM ('ACTIVE', 'COMPLETED', 'CANCELLED');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.createTable(
      new Table({
        name: 'visit_sessions',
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
          },
          {
            name: 'start_location_id',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'current_location_id',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'status',
            type: 'visit_session_status_enum',
            default: "'ACTIVE'",
            isNullable: false,
          },
          {
            name: 'is_sync',
            type: 'boolean',
            default: false,
            isNullable: false,
          },
          {
            name: 'started_at',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'ended_at',
            type: 'timestamp',
            isNullable: true,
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

    // Create foreign key constraint for visitor_card_id
    await queryRunner.createForeignKey(
      'visit_sessions',
      new TableForeignKey({
        columnNames: ['visitor_card_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'visitor_cards',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
        name: 'FK_VISIT_SESSIONS_VISITOR_CARD_ID',
      })
    );

    // Create foreign key constraint for start_location_id
    await queryRunner.createForeignKey(
      'visit_sessions',
      new TableForeignKey({
        columnNames: ['start_location_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'blueprint_elements',
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
        name: 'FK_VISIT_SESSIONS_START_LOCATION_ID',
      })
    );

    // Create foreign key constraint for current_location_id
    await queryRunner.createForeignKey(
      'visit_sessions',
      new TableForeignKey({
        columnNames: ['current_location_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'blueprint_elements',
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
        name: 'FK_VISIT_SESSIONS_CURRENT_LOCATION_ID',
      })
    );

    // Create index on visitor_card_id for faster lookups
    await queryRunner.createIndex(
      'visit_sessions',
      new TableIndex({
        name: 'IDX_VISIT_SESSIONS_VISITOR_CARD_ID',
        columnNames: ['visitor_card_id'],
      })
    );

    // Create index on status for faster filtering
    await queryRunner.createIndex(
      'visit_sessions',
      new TableIndex({
        name: 'IDX_VISIT_SESSIONS_STATUS',
        columnNames: ['status'],
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.dropIndex('visit_sessions', 'IDX_VISIT_SESSIONS_STATUS');
    await queryRunner.dropIndex(
      'visit_sessions',
      'IDX_VISIT_SESSIONS_VISITOR_CARD_ID'
    );

    // Drop foreign keys
    await queryRunner.dropForeignKey(
      'visit_sessions',
      'FK_VISIT_SESSIONS_CURRENT_LOCATION_ID'
    );
    await queryRunner.dropForeignKey(
      'visit_sessions',
      'FK_VISIT_SESSIONS_START_LOCATION_ID'
    );
    await queryRunner.dropForeignKey(
      'visit_sessions',
      'FK_VISIT_SESSIONS_VISITOR_CARD_ID'
    );

    // Drop table
    await queryRunner.dropTable('visit_sessions');

    // Drop enum type
    await queryRunner.query(`DROP TYPE IF EXISTS "visit_session_status_enum"`);
  }
}
