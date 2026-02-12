import { Repository } from 'typeorm';
import { getRepository } from '../config/database';
import { Example } from '../models/Example.entity';

export class ExampleService {
  private repository: Repository<Example>;

  constructor() {
    this.repository = getRepository(Example);
  }

  async findAll(): Promise<Example[]> {
    try {
      return await this.repository.find();
    } catch (error) {
      throw new Error(`Failed to fetch examples: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async findOne(id: string): Promise<Example | null> {
    try {
      return await this.repository.findOne({ where: { id } });
    } catch (error) {
      throw new Error(`Failed to fetch example: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async create(data: Partial<Example>): Promise<Example> {
    try {
      const example = this.repository.create(data);
      return await this.repository.save(example);
    } catch (error) {
      throw new Error(`Failed to create example: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async update(id: string, data: Partial<Example>): Promise<Example> {
    try {
      await this.repository.update(id, data);
      const updated = await this.repository.findOne({ where: { id } });
      if (!updated) {
        throw new Error('Example not found after update');
      }
      return updated;
    } catch (error) {
      throw new Error(`Failed to update example: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const result = await this.repository.delete(id);
      if (result.affected === 0) {
        throw new Error('Example not found');
      }
    } catch (error) {
      throw new Error(`Failed to delete example: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
