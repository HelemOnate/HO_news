import { Router } from 'express';
import authorRouter from './author.routes';
import newsRouter from './news.routes';

const apiRouter = Router();

apiRouter.use('/authors', authorRouter);
apiRouter.use('/news', newsRouter);

export default apiRouter;
