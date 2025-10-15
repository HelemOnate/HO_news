import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { HO_Author, HO_News } from '../models';
import { ApiResponse } from '../types';

export class AuthorController {
  async getAllAuthors(req: Request, res: Response) {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;

      if (page && limit) {
        const offset = (page - 1) * limit;

        const { count, rows } = await HO_Author.findAndCountAll({
          include: [{ 
            model: HO_News, 
            as: 'news',
            attributes: ['id', 'abstract', 'createdAt']  // Solo campos esenciales
          }],
          order: [['createdAt', 'DESC']],
          attributes: ['id', 'name', 'createdAt'],  // Solo campos esenciales del autor
          limit,
          offset,
        });

        const response: ApiResponse = {
          success: true,
          message: 'Authors retrieved successfully',
          data: {
            authors: rows,
            totalItems: count,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
          },
        };

        return res.status(200).json(response);
      }

      const authors = await HO_Author.findAll({
        include: [{ 
          model: HO_News, 
          as: 'news',
          attributes: ['id', 'abstract', 'createdAt']  // Solo campos esenciales
        }],
        order: [['createdAt', 'DESC']],
        attributes: ['id', 'name', 'createdAt']  // Solo campos esenciales del autor
      });

      const response: ApiResponse = {
        success: true,
        message: 'Authors retrieved successfully',
        data: authors,
      };

      return res.status(200).json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: 'Error retrieving authors',
        error: error instanceof Error ? error.message : 'Unknown error',
      };

      return res.status(500).json(response);
    }
  }

  async getAuthorById(req: Request, res: Response) {
    try {
      const authorId = parseInt(req.params.id, 10);
      const author = await HO_Author.findByPk(authorId, {
        include: [{ 
          model: HO_News, 
          as: 'news',
          attributes: ['id', 'abstract', 'createdAt']  // Solo campos esenciales
        }],
        attributes: ['id', 'name', 'createdAt']  // Solo campos esenciales del autor
      });

      if (!author) {
        return res.status(404).json({
          success: false,
          message: `Author with id ${authorId} not found`,
        });
      }

      const response: ApiResponse = {
        success: true,
        message: 'Author retrieved successfully',
        data: author,
      };

      return res.status(200).json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: 'Error retrieving author',
        error: error instanceof Error ? error.message : 'Unknown error',
      };

      return res.status(500).json(response);
    }
  }

  async createAuthor(req: Request, res: Response) {
    try {
      const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';

      if (!name) {
        return res.status(400).json({
          success: false,
          message: 'Name is required and must be a non-empty string',
        });
      }

      const existingAuthor = await HO_Author.findOne({ where: { name } });
      if (existingAuthor) {
        return res.status(409).json({
          success: false,
          message: `Author with name "${name}" already exists`,
        });
      }

      const author = await HO_Author.create({ name });

      const response: ApiResponse = {
        success: true,
        message: 'Author created successfully',
        data: author,
      };

      return res.status(201).json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: 'Error creating author',
        error: error instanceof Error ? error.message : 'Unknown error',
      };

      return res.status(500).json(response);
    }
  }

  async updateAuthor(req: Request, res: Response) {
    try {
      const authorId = parseInt(req.params.id, 10);
      const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';

      if (!name) {
        return res.status(400).json({
          success: false,
          message: 'Name is required and must be a non-empty string',
        });
      }

      const author = await HO_Author.findByPk(authorId);
      if (!author) {
        return res.status(404).json({
          success: false,
          message: `Author with id ${authorId} not found`,
        });
      }

      const existingAuthor = await HO_Author.findOne({
        where: {
          id: { [Op.ne]: authorId },
          name,
        },
      });

      if (existingAuthor) {
        return res.status(409).json({
          success: false,
          message: `Author with name "${name}" already exists`,
        });
      }

      await author.update({ name });

      const response: ApiResponse = {
        success: true,
        message: 'Author updated successfully',
        data: author,
      };

      return res.status(200).json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: 'Error updating author',
        error: error instanceof Error ? error.message : 'Unknown error',
      };

      return res.status(500).json(response);
    }
  }

  async deleteAuthor(req: Request, res: Response) {
    try {
      const authorId = parseInt(req.params.id, 10);
      const author = await HO_Author.findByPk(authorId);

      if (!author) {
        return res.status(404).json({
          success: false,
          message: `Author with id ${authorId} not found`,
        });
      }

      const newsCount = await HO_News.count({ where: { author_id: authorId } });
      if (newsCount > 0) {
        return res.status(409).json({
          success: false,
          message: `Cannot delete author with id ${authorId}. Author has ${newsCount} news articles associated`,
        });
      }

      await author.destroy();

      const response: ApiResponse = {
        success: true,
        message: 'Author deleted successfully',
      };

      return res.status(200).json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        message: 'Error deleting author',
        error: error instanceof Error ? error.message : 'Unknown error',
      };

      return res.status(500).json(response);
    }
  }
}