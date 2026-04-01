/**
 * RabbitMQ message pattern constants.
 * Each key maps to a unique string used as the @MessagePattern in microservices
 * and as the pattern argument in ClientProxy.send().
 */
export const RMQ_MESSAGES = {
  // ─────────────────────────────────────────────
  //  Authentication
  // ─────────────────────────────────────────────
  AUTH: {
    SIGN_UP: 'auth.sign_up',
    SIGN_IN: 'auth.sign_in',
  },

  // ─────────────────────────────────────────────
  //  Course
  // ─────────────────────────────────────────────
  COURSE: {
    CREATE:   'course.create',
    FIND_ALL: 'course.find_all',
    FIND_ONE: 'course.find_one',
    UPDATE:   'course.update',
    DELETE:   'course.delete',
  },
} as const;

// ─────────────────────────────────────────────
//  RabbitMQ Queue Names
// ─────────────────────────────────────────────
export const RMQ_QUEUES = {
  USER_SVC:   'USER_SVC_QUEUE',
  COURSE_SVC: 'COURSE_SVC_QUEUE',
} as const;
