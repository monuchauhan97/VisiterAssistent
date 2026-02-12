import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class CreateVisitorCardsTable1708100000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'visitor_cards',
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
            name: 'purpose',
            type: 'varchar',
            length: '500',
            isNullable: false,
          },
          {
            name: 'destination_element_id',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'expires_at',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'is_active',
            type: 'boolean',
            default: true,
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

    // Create foreign key constraint for building_id
    await queryRunner.createForeignKey(
      'visitor_cards',
      new TableForeignKey({
        columnNames: ['building_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'buildings',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
        name: 'FK_VISITOR_CARDS_BUILDING_ID',
      })
    );

    // Create foreign key constraint for destination_element_id
    await queryRunner.createForeignKey(
      'visitor_cards',
      new TableForeignKey({
        columnNames: ['destination_element_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'blueprint_elements',
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
        name: 'FK_VISITOR_CARDS_DESTINATION_ELEMENT_ID',
      })
    );

    // Create index on building_id for faster lookups
    await queryRunner.createIndex(
      'visitor_cards',
      new TableIndex({
        name: 'IDX_VISITOR_CARDS_BUILDING_ID',
        columnNames: ['building_id'],
      })
    );

    // Create index on destination_element_id for faster lookups
    await queryRunner.createIndex(
      'visitor_cards',
      new TableIndex({
        name: 'IDX_VISITOR_CARDS_DESTINATION_ELEMENT_ID',
        columnNames: ['destination_element_id'],
      })
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.dropIndex(
      'visitor_cards',
      'IDX_VISITOR_CARDS_DESTINATION_ELEMENT_ID'
    );
    await queryRunner.dropIndex('visitor_cards', 'IDX_VISITOR_CARDS_BUILDING_ID');

    // Drop foreign keys
    await queryRunner.dropForeignKey(
      'visitor_cards',
      'FK_VISITOR_CARDS_DESTINATION_ELEMENT_ID'
    );
    await queryRunner.dropForeignKey('visitor_cards', 'FK_VISITOR_CARDS_BUILDING_ID');

    // Drop table
    await queryRunner.dropTable('visitor_cards');
  }
}
