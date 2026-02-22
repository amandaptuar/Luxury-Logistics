import { z } from 'zod';
import { 
  insertUserSettingsSchema, 
  insertCompanyProfileSchema, 
  insertDriverProfileSchema, 
  insertTruckSchema, 
  insertLoadSchema,
  userSettings,
  companyProfiles,
  driverProfiles,
  trucks,
  loads,
  trackings,
  wallets,
  transactions
} from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  userSettings: {
    get: {
      method: 'GET' as const,
      path: '/api/settings' as const,
      responses: {
        200: z.custom<typeof userSettings.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    },
    update: {
      method: 'PUT' as const,
      path: '/api/settings' as const,
      input: insertUserSettingsSchema.partial(),
      responses: {
        200: z.custom<typeof userSettings.$inferSelect>(),
        400: errorSchemas.validation,
      }
    }
  },
  company: {
    get: {
      method: 'GET' as const,
      path: '/api/company/profile' as const,
      responses: {
        200: z.custom<typeof companyProfiles.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    },
    update: {
      method: 'PUT' as const,
      path: '/api/company/profile' as const,
      input: insertCompanyProfileSchema.partial(),
      responses: {
        200: z.custom<typeof companyProfiles.$inferSelect>(),
        400: errorSchemas.validation,
      }
    }
  },
  driver: {
    get: {
      method: 'GET' as const,
      path: '/api/driver/profile' as const,
      responses: {
        200: z.custom<typeof driverProfiles.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    },
    update: {
      method: 'PUT' as const,
      path: '/api/driver/profile' as const,
      input: insertDriverProfileSchema.partial(),
      responses: {
        200: z.custom<typeof driverProfiles.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    nearby: {
      method: 'GET' as const,
      path: '/api/drivers/nearby' as const,
      input: z.object({
        lat: z.coerce.number().optional(),
        lng: z.coerce.number().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof driverProfiles.$inferSelect>()),
      }
    }
  },
  loads: {
    list: {
      method: 'GET' as const,
      path: '/api/loads' as const,
      input: z.object({
        role: z.enum(['company', 'driver', 'admin']).optional(),
        status: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof loads.$inferSelect>()),
      }
    },
    get: {
      method: 'GET' as const,
      path: '/api/loads/:id' as const,
      responses: {
        200: z.custom<typeof loads.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/loads' as const,
      input: insertLoadSchema,
      responses: {
        201: z.custom<typeof loads.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/loads/:id' as const,
      input: insertLoadSchema.partial(),
      responses: {
        200: z.custom<typeof loads.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      }
    }
  },
  wallet: {
    get: {
      method: 'GET' as const,
      path: '/api/wallet' as const,
      responses: {
        200: z.custom<typeof wallets.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    },
    transactions: {
      method: 'GET' as const,
      path: '/api/wallet/transactions' as const,
      responses: {
        200: z.array(z.custom<typeof transactions.$inferSelect>()),
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export const ws = {
  send: {
    locationUpdate: z.object({ lat: z.number(), lng: z.number() }),
  },
  receive: {
    locationUpdated: z.object({ driverId: z.number(), lat: z.number(), lng: z.number() }),
    loadStatusChanged: z.object({ loadId: z.number(), status: z.string() })
  },
};
