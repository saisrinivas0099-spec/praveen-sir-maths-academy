
import {
  EXAMS,
  SUBJECTS,
  SYLLABUS,
  SYLLABUS_VERSIONS
} from "./syllabusContent";

// Return complete chapter objects.
// Each chapter has: { chapter, topics }
export const getChapters = (examId) => {
  const syllabus = SYLLABUS[examId];

  return Array.isArray(syllabus) ? syllabus : [];
};

// Return complete topic objects.
// Each topic has: { topic, subtopics }
export const getTopics = (examId, chapterName) => {
  const chapters = SYLLABUS[examId] || [];

  const chapter = chapters.find(
    item => item.chapter === chapterName
  );

  return chapter && Array.isArray(chapter.topics)
    ? chapter.topics
    : [];
};

// Return subtopic strings
export const getSubtopics = (
  examId,
  chapterName,
  topicName
) => {
  const chapters = SYLLABUS[examId] || [];

  const chapter = chapters.find(
    item => item.chapter === chapterName
  );

  if (!chapter || !Array.isArray(chapter.topics)) {
    return [];
  }

  const topic = chapter.topics.find(
    item => item.topic === topicName
  );

  return topic && Array.isArray(topic.subtopics)
    ? topic.subtopics
    : [];
};

export const getChapterData = (examId, chapterName) => {
  const chapters = SYLLABUS[examId] || [];

  return chapters.find(
    item => item.chapter === chapterName
  ) || null;
};

export const getExamSyllabus = (examId) => {
  return SYLLABUS[examId] || [];
};

export const getSyllabusVersion = (examId) => {
  return SYLLABUS_VERSIONS[examId] || "";
};

// Re-export syllabus information
export {
  EXAMS,
  SUBJECTS,
  SYLLABUS,
  SYLLABUS_VERSIONS
};
