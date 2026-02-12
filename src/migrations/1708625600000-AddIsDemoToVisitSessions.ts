import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
} from 'typeorm';

export class AddIsDemoToVisitSessions1708625600000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Make visitor_card_id nullable for demo sessions
    await queryRunner.query(`
      ALTER TABLE "visit_sessions" 
      ALTER COLUMN "visitor_card_id" DROP NOT NULL
    `);

    // Drop existing foreign key constraint
    await queryRunner.query(`
      ALTER TABLE "visit_sessions" 
      DROP CONSTRAINT IF EXISTS "FK_VISIT_SESSIONS_VISITOR_CARD_ID"
    `);

    // Recreate foreign key constraint with nullable support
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

    // Add is_demo column
    await queryRunner.addColumn(
      'visit_sessions',
      new TableColumn({
        name: 'is_demo',
        type: 'boolean',
        default: false,
        isNullable: false,
      })
    );

    // Create index on is_demo for faster filtering
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_VISIT_SESSIONS_IS_DEMO" 
      ON "visit_sessions" ("is_demo")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop index
    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_VISIT_SESSIONS_IS_DEMO"
    `);

    // Drop is_demo column
    await queryRunner.dropColumn('visit_sessions', 'is_demo');

    // Drop foreign key constraint
    await queryRunner.query(`
      ALTER TABLE "visit_sessions" 
      DROP CONSTRAINT IF EXISTS "FK_VISIT_SESSIONS_VISITOR_CARD_ID"
    `);

    // Make visitor_card_id NOT NULL again
    await queryRunner.query(`
      ALTER TABLE "visit_sessions" 
      ALTER COLUMN "visitor_card_id" SET NOT NULL
    `);

    // Recreate foreign key constraint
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
  }
}
