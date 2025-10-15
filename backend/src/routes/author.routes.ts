import { Router } from 'express';
import { AuthorController } from '../controllers/author.controller';

const authorRouter = Router();
const controller = new AuthorController();

authorRouter.get('/', controller.getAllAuthors.bind(controller));
authorRouter.get('/:id', controller.getAuthorById.bind(controller));
authorRouter.post('/', controller.createAuthor.bind(controller));
authorRouter.put('/:id', controller.updateAuthor.bind(controller));
authorRouter.delete('/:id', controller.deleteAuthor.bind(controller));

export default authorRouter;
