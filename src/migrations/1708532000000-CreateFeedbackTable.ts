import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class CreateFeedbackTable1708532000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'feedback',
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
            name: 'rating',
            type: 'integer',
            isNullable: false,
          },
          {
            name: 'comment',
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
      'feedback',
      new TableForeignKey({
        columnNames: ['visit_session_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'visit_sessions',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
        name: 'FK_FEEDBACK_VISIT_SESSION_ID',
      })
    );

    // Create index on visit_session_id for faster lookups
    await queryRunner.createIndex(
      'feedback',
      new TableIndex({
        name: 'IDX_FEEDBACK_VISIT_SESSION_ID',
        columnNames: ['visit_session_id'],
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop index
    await queryRunner.dropIndex('feedback', 'IDX_FEEDBACK_VISIT_SESSION_ID');

    // Drop foreign key
    await queryRunner.dropForeignKey('feedback', 'FK_FEEDBACK_VISIT_SESSION_ID');

    // Drop table
    await queryRunner.dropTable('feedback');
  }
}
