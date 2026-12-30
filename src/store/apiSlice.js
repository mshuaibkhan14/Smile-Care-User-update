import { createApi } from '@reduxjs/toolkit/query/react';
import api from '../api/axios';

// Simple Axios baseQuery so RTK Query hooks (caching, loading states) use our axios instance
const axiosBaseQuery =
  () =>
  async ({ url, method = 'GET', data, params }) => {
    try {
      const result = await api({ url, method, data, params });
      return { data: result.data };
    } catch (err) {
      return {
        error: {
          status: err.response?.status,
          data: err.response?.data || err.message,
        },
      };
    }
  };

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: axiosBaseQuery(),
  tagTypes: ['Services', 'Dentists', 'Testimonials', 'Appointments', 'Users'],
  endpoints: (builder) => ({
    // ---- Services ----------------------------------------------------------
    getServices: builder.query({
      query: () => ({ url: '/services' }),
      providesTags: ['Services'],
    }),
    getServiceById: builder.query({
      query: (id) => ({ url: `/services/${id}` }),
      providesTags: (result, error, id) => [{ type: 'Services', id }],
    }),

    // ---- Dentists ----------------------------------------------------------
    getDentists: builder.query({
      query: () => ({ url: '/dentists' }),
      providesTags: ['Dentists'],
    }),

    // ---- Testimonials ------------------------------------------------------
    getTestimonials: builder.query({
      query: () => ({ url: '/testimonials' }),
      providesTags: ['Testimonials'],
    }),

    // ---- Appointments (CRUD) -----------------------------------------------
    getAppointmentsForDoctorDate: builder.query({
      query: ({ doctorCode, date }) => ({
        url: '/appointments',
        params: { doctorCode, date },
      }),
      providesTags: ['Appointments'],
    }),
    getAppointmentsForUser: builder.query({
      query: (userId) => ({
        url: '/appointments',
        params: { userId },
      }),
      providesTags: ['Appointments'],
    }),
    createAppointment: builder.mutation({
      query: (appointment) => ({
        url: '/appointments',
        method: 'POST',
        data: appointment,
      }),
      invalidatesTags: ['Appointments'],
    }),
    deleteAppointment: builder.mutation({
      query: (id) => ({
        url: `/appointments/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Appointments'],
    }),

    // ---- Auth / Profile ----------------------------------------------------
    loginUser: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        data: credentials,
      }),
    }),
    signupUser: builder.mutation({
      query: (newUser) => ({
        url: '/auth/signup',
        method: 'POST',
        data: newUser,
      }),
    }),
    verifyOtp: builder.mutation({
      query: (payload) => ({
        url: '/auth/verify-otp',
        method: 'POST',
        data: payload,
      }),
    }),
    resendOtp: builder.mutation({
      query: (payload) => ({
        url: '/auth/resend-otp',
        method: 'POST',
        data: payload,
      }),
    }),
    logoutUser: builder.mutation({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
    }),
    updateUser: builder.mutation({
      query: ({ id, ...patch }) => ({
        url: `/users/${id}`,
        method: 'PATCH',
        data: patch,
      }),
      invalidatesTags: ['Users'],
    }),
  }),
});

export const {
  useGetServicesQuery,
  useGetServiceByIdQuery,
  useGetDentistsQuery,
  useGetTestimonialsQuery,
  useGetAppointmentsForDoctorDateQuery,
  useGetAppointmentsForUserQuery,
  useCreateAppointmentMutation,
  useDeleteAppointmentMutation,
  useLoginUserMutation,
  useSignupUserMutation,
  useVerifyOtpMutation,
  useResendOtpMutation,
  useLogoutUserMutation,
  useUpdateUserMutation,
} = apiSlice;
