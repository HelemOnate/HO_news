import 'reflect-metadata';
import dotenv from 'dotenv';
import { faker } from '@faker-js/faker';
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import sequelize from '../config/database';
import { HO_Author, HO_News } from '../models';

dotenv.config();

// ========================================
// CONFIGURACIÓN DE SEED - EDITA AQUÍ
// ========================================
// Configura aquí la cantidad de datos que quieres generar:
// - Si dejas undefined, el sistema te preguntará o usará los valores por defecto
// - Si pones un número, se usará ese valor directamente

const SEED_CONFIG = {
  // Cantidad de autores a crear
  // Ejemplos: 15, 50, 100, undefined
  AUTHORS_COUNT: 30,          // ← Cambia este número
  
  // Cantidad de noticias por autor  
  // Ejemplos: 5, 10, 20, undefined
  NEWS_PER_AUTHOR: 33,         // ← Cambia este número
  
  // Valores por defecto si no se especifica nada
  DEFAULT_AUTHOR_COUNT: 10,
  DEFAULT_NEWS_PER_AUTHOR: 3,
};

/* 
EJEMPLOS DE USO:

1. Para generar muchos datos de prueba:
   AUTHORS_COUNT: 100,
   NEWS_PER_AUTHOR: 10,
   // Resultado: 100 autores con 1000 noticias en total

2. Para pruebas rápidas:
   AUTHORS_COUNT: 5,
   NEWS_PER_AUTHOR: 2,
   // Resultado: 5 autores con 10 noticias en total

3. Para que te pregunte interactivamente:
   AUTHORS_COUNT: undefined,
   NEWS_PER_AUTHOR: undefined,
   // El programa te preguntará cuántos quieres
*/

// ========================================
// NO EDITES DEBAJO DE ESTA LÍNEA
// ========================================

// Priority order: CLI args > SEED_CONFIG above > ENV > prompt > defaults
const AUTHORS_OVERRIDE: number | undefined = SEED_CONFIG.AUTHORS_COUNT;
const NEWS_PER_AUTHOR_OVERRIDE: number | undefined = SEED_CONFIG.NEWS_PER_AUTHOR;

interface SeedOptions {
  authorCount?: number;
  newsPerAuthor?: number;
  fresh: boolean;
}

const getSeedOptionsFromArgs = (): SeedOptions => {
  const args = process.argv.slice(2);

  const authorArg = args.find((arg) => arg.startsWith('--authors='));
  const newsArg = args.find((arg) => arg.startsWith('--news='));
  const fresh = args.includes('--fresh');

  // Read from CLI args first
  let authorCount = authorArg ? parseInt(authorArg.split('=')[1], 10) : undefined;
  let newsPerAuthor = newsArg ? parseInt(newsArg.split('=')[1], 10) : undefined;

  // If not provided, use in-code overrides if set
  if (authorCount === undefined && typeof AUTHORS_OVERRIDE === 'number') {
    authorCount = AUTHORS_OVERRIDE;
  }
  if (newsPerAuthor === undefined && typeof NEWS_PER_AUTHOR_OVERRIDE === 'number') {
    newsPerAuthor = NEWS_PER_AUTHOR_OVERRIDE;
  }

  // If still not provided, read from environment variables
  if (authorCount === undefined && process.env.SEED_AUTHORS) {
    const envAuthors = parseInt(process.env.SEED_AUTHORS, 10);
    if (!Number.isNaN(envAuthors)) authorCount = envAuthors;
  }
  if (newsPerAuthor === undefined && process.env.SEED_NEWS) {
    const envNews = parseInt(process.env.SEED_NEWS, 10);
    if (!Number.isNaN(envNews)) newsPerAuthor = envNews;
  }

  return {
    authorCount: authorCount && !Number.isNaN(authorCount) ? authorCount : undefined,
    newsPerAuthor: newsPerAuthor && !Number.isNaN(newsPerAuthor) ? newsPerAuthor : undefined,
    fresh,
  };
};

const promptForNumber = async (message: string, defaultValue: number): Promise<number> => {
  if (!process.stdin.isTTY) {
    return defaultValue;
  }

  const rl = createInterface({ input, output });

  try {
    const answer = (await rl.question(`${message} (${defaultValue}): `)).trim();

    if (!answer) {
      return defaultValue;
    }

    const parsed = parseInt(answer, 10);
    return Number.isNaN(parsed) ? defaultValue : Math.max(parsed, 0);
  } finally {
    rl.close();
  }
};

const resolveSeedOptions = async (): Promise<Required<SeedOptions>> => {
  const optionsFromArgs = getSeedOptionsFromArgs();

  let authorCount = optionsFromArgs.authorCount;
  let newsPerAuthor = optionsFromArgs.newsPerAuthor;

  if (authorCount === undefined) {
    authorCount = await promptForNumber('How many authors would you like to generate?', SEED_CONFIG.DEFAULT_AUTHOR_COUNT);
  }

  if (newsPerAuthor === undefined) {
    newsPerAuthor = await promptForNumber('How many news items per author?', SEED_CONFIG.DEFAULT_NEWS_PER_AUTHOR);
  }

  return {
    authorCount: authorCount || SEED_CONFIG.DEFAULT_AUTHOR_COUNT,
    newsPerAuthor: newsPerAuthor || SEED_CONFIG.DEFAULT_NEWS_PER_AUTHOR,
    fresh: optionsFromArgs.fresh,
  };
};

const createAuthor = async () => {
  return HO_Author.create({
    name: faker.person.fullName(),
  });
};

const createNewsForAuthor = async (authorId: number, count: number) => {
  const newsEntries = [];

  for (let i = 0; i < count; i += 1) {
    newsEntries.push(
      HO_News.create({
        author_id: authorId,
        abstract: faker.lorem.sentence(),
        content_news: faker.lorem.paragraphs({ min: 2, max: 5 }),
      }),
    );
  }

  await Promise.all(newsEntries);
};

const seed = async () => {
  const { authorCount, newsPerAuthor, fresh } = await resolveSeedOptions();

  console.log('Starting database seed with options:', { authorCount, newsPerAuthor, fresh });

  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');

    await sequelize.sync({ force: fresh });
    if (fresh) {
      console.log('Database synced with force: true (tables recreated).');
    }

    const authors: HO_Author[] = [];

    for (let i = 0; i < authorCount; i += 1) {
      const author = await createAuthor();
      authors.push(author);
    }

    console.log(`Created ${authors.length} authors.`);

    for (const author of authors) {
      await createNewsForAuthor(author.id, newsPerAuthor);
    }

    console.log(`Created ${authors.length * newsPerAuthor} news entries.`);

    console.log('Seeding completed successfully.');
    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    await sequelize.close();
    process.exit(1);
  }
};

void seed();
