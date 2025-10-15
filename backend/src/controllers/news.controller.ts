import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { HO_Author, HO_News } from '../models';
import { ApiResponse } from '../types';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

export class NewsController {
  async getAllNews(req: Request, res: Response) {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;

      if (page && limit) {
        const offset = (page - 1) * limit;

        const { count, rows } = await HO_News.findAndCountAll({
          include: [{ 
            model: HO_Author, 
            as: 'author', 
            attributes: ['id', 'name']  // Solo ID y nombre del autor
          }],
          order: [['createdAt', 'DESC']],
          attributes: ['id', 'abstract', 'content_news', 'author_id', 'createdAt'],  // Campos esenciales
          limit,
          offset,
        });

        const response: ApiResponse = {
          success: true,
          message: 'News retrieved successfully',
          data: {
            news: rows,
            totalItems: count,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
          },
        };

        return res.status(200).json(response);
      }

      const news = await HO_News.findAll({
        include: [{ 
          model: HO_Author, 
          as: 'author', 
          attributes: ['id', 'name']  // Solo ID y nombre del autor
        }],
        order: [['createdAt', 'DESC']],
        attributes: ['id', 'abstract', 'content_news', 'author_id', 'createdAt'],  // Campos esenciales
      });

      const response: ApiResponse = {
        success: true,
        message: 'News retrieved successfully',
        data: news,
      };

      return res.status(200).json(response);
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Error retrieving news',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async getNewsById(req: Request, res: Response) {
    try {
      const newsId = parseInt(req.params.id, 10);
      const news = await HO_News.findByPk(newsId, {
        include: [{ 
          model: HO_Author, 
          as: 'author', 
          attributes: ['id', 'name']  // Solo ID y nombre del autor
        }],
        attributes: ['id', 'abstract', 'content_news', 'author_id', 'createdAt']  // Campos esenciales
      });

      if (!news) {
        return res.status(404).json({
          success: false,
          message: `News with id ${newsId} not found`,
        });
      }

      const response: ApiResponse = {
        success: true,
        message: 'News retrieved successfully',
        data: news,
      };

      return res.status(200).json(response);
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Error retrieving news',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async createNews(req: Request, res: Response) {
    try {
      const { abstract, content_news, author_id } = req.body;
      const authorId = Number(author_id);

      if (!authorId || Number.isNaN(authorId)) {
        return res.status(400).json({
          success: false,
          message: 'author_id is required and must be a valid number',
        });
      }

      const author = await HO_Author.findByPk(authorId);
      if (!author) {
        return res.status(404).json({
          success: false,
          message: `Author with id ${authorId} not found`,
        });
      }

      const news = await HO_News.create({
        abstract,
        content_news,
        author_id: authorId,
      });

      const newsWithAuthor = await HO_News.findByPk(news.id, {
        include: [{ model: HO_Author, as: 'author', attributes: ['id', 'name'] }],
      });

      const response: ApiResponse = {
        success: true,
        message: 'News created successfully',
        data: newsWithAuthor,
      };

      return res.status(201).json(response);
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Error creating news',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async updateNews(req: Request, res: Response) {
    try {
      const newsId = parseInt(req.params.id, 10);
      const { abstract, content_news, author_id } = req.body;

      const news = await HO_News.findByPk(newsId);
      if (!news) {
        return res.status(404).json({
          success: false,
          message: `News with id ${newsId} not found`,
        });
      }

      if (author_id !== undefined) {
        const authorId = Number(author_id);
        if (Number.isNaN(authorId)) {
          return res.status(400).json({
            success: false,
            message: 'author_id must be a valid number',
          });
        }

        const author = await HO_Author.findByPk(authorId);
        if (!author) {
          return res.status(404).json({
            success: false,
            message: `Author with id ${authorId} not found`,
          });
        }

        news.author_id = authorId;
      }

      if (abstract !== undefined) news.abstract = abstract;
      if (content_news !== undefined) news.content_news = content_news;

      await news.save();

      const updatedNews = await HO_News.findByPk(news.id, {
        include: [{ model: HO_Author, as: 'author', attributes: ['id', 'name'] }],
      });

      const response: ApiResponse = {
        success: true,
        message: 'News updated successfully',
        data: updatedNews,
      };

      return res.status(200).json(response);
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Error updating news',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async deleteNews(req: Request, res: Response) {
    try {
      const newsId = parseInt(req.params.id, 10);
      const news = await HO_News.findByPk(newsId);

      if (!news) {
        return res.status(404).json({
          success: false,
          message: `News with id ${newsId} not found`,
        });
      }

      await news.destroy();

      const response: ApiResponse = {
        success: true,
        message: 'News deleted successfully',
      };

      return res.status(200).json(response);
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Error deleting news',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async getNewsByAuthor(req: Request, res: Response) {
    try {
      const authorId = parseInt(req.params.authorId, 10);
      const page = parseInt((req.query.page as string) ?? `${DEFAULT_PAGE}`, 10) || DEFAULT_PAGE;
      const limit = parseInt((req.query.limit as string) ?? `${DEFAULT_LIMIT}`, 10) || DEFAULT_LIMIT;
      const offset = (page - 1) * limit;

      const author = await HO_Author.findByPk(authorId);
      if (!author) {
        return res.status(404).json({
          success: false,
          message: `Author with id ${authorId} not found`,
        });
      }

      const { count, rows } = await HO_News.findAndCountAll({
        where: { author_id: authorId },
        include: [{ 
          model: HO_Author, 
          as: 'author', 
          attributes: ['id', 'name']  // Solo ID y nombre del autor
        }],
        order: [['createdAt', 'DESC']],
        attributes: ['id', 'abstract', 'content_news', 'author_id', 'createdAt'],  // Campos esenciales
        limit,
        offset,
      });

      const response: ApiResponse = {
        success: true,
        message: 'News retrieved successfully',
        data: {
          news: rows,
          totalItems: count,
          totalPages: Math.ceil(count / limit),
          currentPage: page,
          author,
        },
      };

      return res.status(200).json(response);
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Error retrieving news by author',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  async searchNews(req: Request, res: Response) {
    try {
      const searchTerm = (req.query.q as string) ?? '';
      const page = parseInt((req.query.page as string) ?? `${DEFAULT_PAGE}`, 10) || DEFAULT_PAGE;
      const limit = parseInt((req.query.limit as string) ?? `${DEFAULT_LIMIT}`, 10) || DEFAULT_LIMIT;
      const offset = (page - 1) * limit;

      const { count, rows } = await HO_News.findAndCountAll({
        where: searchTerm
          ? {
              [Op.or]: [
                { abstract: { [Op.like]: `%${searchTerm}%` } },
                { content_news: { [Op.like]: `%${searchTerm}%` } },
              ],
            }
          : undefined,
        include: [{ 
          model: HO_Author, 
          as: 'author', 
          attributes: ['id', 'name']  // Solo ID y nombre del autor
        }],
        order: [['createdAt', 'DESC']],
        attributes: ['id', 'abstract', 'content_news', 'author_id', 'createdAt'],  // Campos esenciales
        limit,
        offset,
      });

      const response: ApiResponse = {
        success: true,
        message: 'News retrieved successfully',
        data: {
          news: rows,
          totalItems: count,
          totalPages: Math.ceil(count / limit),
          currentPage: page,
          searchTerm,
        },
      };

      return res.status(200).json(response);
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Error searching news',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
}
