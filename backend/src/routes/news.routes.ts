import { Router } from 'express';
import { NewsController } from '../controllers/news.controller';

const newsRouter = Router();
const controller = new NewsController();

newsRouter.get('/', controller.getAllNews.bind(controller));
newsRouter.get('/search', controller.searchNews.bind(controller));
newsRouter.get('/author/:authorId', controller.getNewsByAuthor.bind(controller));
newsRouter.get('/:id', controller.getNewsById.bind(controller));
newsRouter.post('/', controller.createNews.bind(controller));
newsRouter.put('/:id', controller.updateNews.bind(controller));
newsRouter.delete('/:id', controller.deleteNews.bind(controller));

export default newsRouter;
