import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class CreateVisitStepsTable1708359200000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'visit_steps',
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
            name: 'step_order',
            type: 'integer',
            isNullable: false,
          },
          {
            name: 'instruction',
            type: 'text',
            isNullable: false,
          },
          {
            name: 'completed',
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
      'visit_steps',
      new TableForeignKey({
        columnNames: ['visit_session_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'visit_sessions',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
        name: 'FK_VISIT_STEPS_VISIT_SESSION_ID',
      })
    );

    // Create index on visit_session_id for faster lookups
    await queryRunner.createIndex(
      'visit_steps',
      new TableIndex({
        name: 'IDX_VISIT_STEPS_VISIT_SESSION_ID',
        columnNames: ['visit_session_id'],
      })
    );

    // Create composite index on visit_session_id and step_order for ordered queries
    await queryRunner.createIndex(
      'visit_steps',
      new TableIndex({
        name: 'IDX_VISIT_STEPS_SESSION_ORDER',
        columnNames: ['visit_session_id', 'step_order'],
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.dropIndex('visit_steps', 'IDX_VISIT_STEPS_SESSION_ORDER');
    await queryRunner.dropIndex('visit_steps', 'IDX_VISIT_STEPS_VISIT_SESSION_ID');

    // Drop foreign key
    await queryRunner.dropForeignKey(
      'visit_steps',
      'FK_VISIT_STEPS_VISIT_SESSION_ID'
    );

    // Drop table
    await queryRunner.dropTable('visit_steps');
  }
}
