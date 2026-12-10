import { createRoot } from 'react-dom/client';
import { coverage, enrichments, lessons, lessonQuestions, modules, moduleQuestions } from '../content';
import Workbench from './workbench';
import './globals.css';
import './learning-resources.css';

createRoot(document.getElementById('root')!).render(
  <Workbench
    modules={modules}
    lessons={lessons}
    coverage={coverage}
    enrichments={enrichments}
    lessonQuestionCounts={Object.fromEntries(lessons.map(lesson => [lesson.id, lessonQuestions.filter(question => question.lessonId === lesson.id).length]))}
    bankCounts={Object.fromEntries(modules.map(module => [module.id, moduleQuestions.filter(question => question.moduleId === module.id).length]))}
  />,
);