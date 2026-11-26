import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const technazApi = createApi({
  reducerPath: "technazApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "/api",
    credentials: "include",
  }),
  tagTypes: [
    "Auth",
    "Home",
    "About",
    "Services",
    "Products",
    "Navbar",
    "Seo",
    "Blog",
    "Contact",
    "ContactQueries",
    "Jobs",
    "Applications",
    "Courses",
    "CourseApplications",
  ],
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (body) => ({
        url: "/auth/login",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Auth"],
    }),
    logout: builder.mutation({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
      invalidatesTags: [
        "Auth",
        "Home",
        "About",
        "Services",
        "Products",
        "Navbar",
        "Seo",
        "Blog",
        "Contact",
        "Jobs",
        "Applications",
        "Courses",
        "CourseApplications",
      ],
    }),
    getMe: builder.query({
      query: () => "/auth/me",
      providesTags: ["Auth"],
    }),
    getHomeContent: builder.query({
      query: () => "/content/home",
      providesTags: ["Home"],
    }),
    updateHomeContent: builder.mutation({
      query: (body) => ({
        url: "/content/home",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Home"],
    }),
    getAboutContent: builder.query({
      query: () => "/content/about",
      providesTags: ["About"],
    }),
    updateAboutContent: builder.mutation({
      query: (body) => ({
        url: "/content/about",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["About"],
    }),
    getServicesContent: builder.query({
      query: () => "/content/services",
      providesTags: ["Services"],
    }),
    updateServicesContent: builder.mutation({
      query: (body) => ({
        url: "/content/services",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Services"],
    }),
    getProductsContent: builder.query({
      query: () => "/content/products",
      providesTags: ["Products"],
    }),
    updateProductsContent: builder.mutation({
      query: (body) => ({
        url: "/content/products",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Products"],
    }),
    getNavbarContent: builder.query({
      query: () => "/navbar",
      providesTags: ["Navbar"],
    }),
    updateNavbarContent: builder.mutation({
      query: (body) => ({
        url: "/navbar",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Navbar"],
    }),
    uploadFile: builder.mutation({
      query: (file) => {
        const formData = new FormData();
        formData.append("file", file);
        return {
          url: "/upload",
          method: "POST",
          body: formData,
        };
      },
    }),
    submitContact: builder.mutation({
      query: (body) => ({
        url: "/contact",
        method: "POST",
        body,
      }),
      invalidatesTags: ["ContactQueries"],
    }),
    getContactQueries: builder.query({
      query: () => "/contact/queries",
      providesTags: ["ContactQueries"],
    }),
    updateContactQuery: builder.mutation({
      query: ({ id, read }) => ({
        url: `/contact/queries/${id}`,
        method: "PATCH",
        body: { read },
      }),
      invalidatesTags: ["ContactQueries"],
    }),
    deleteContactQuery: builder.mutation({
      query: (id) => ({
        url: `/contact/queries/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["ContactQueries"],
    }),
    getSeoSettings: builder.query({
      query: () => "/content/seo",
      providesTags: ["Seo"],
    }),
    updateSeoSettings: builder.mutation({
      query: (body) => ({
        url: "/content/seo",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Seo"],
    }),
    getBlogPosts: builder.query({
      query: () => "/blog",
      providesTags: ["Blog"],
    }),
    getBlogPost: builder.query({
      query: (slug) => `/blog/${slug}`,
      providesTags: (_result, _err, slug) => [{ type: "Blog", id: slug }],
    }),
    createBlogPost: builder.mutation({
      query: (body) => ({
        url: "/blog",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Blog"],
    }),
    updateBlogPost: builder.mutation({
      query: ({ slug, body }) => ({
        url: `/blog/${slug}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Blog"],
    }),
    deleteBlogPost: builder.mutation({
      query: (slug) => ({
        url: `/blog/${slug}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Blog"],
    }),
    getContactContent: builder.query({
      query: () => "/content/contact",
      providesTags: ["Contact"],
    }),
    updateContactContent: builder.mutation({
      query: (body) => ({
        url: "/content/contact",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Contact"],
    }),
    getCareerJobs: builder.query({
      query: () => "/career/jobs",
      providesTags: ["Jobs"],
    }),
    getCareerJob: builder.query({
      query: (slug) => `/career/jobs/${slug}`,
      providesTags: (_result, _err, slug) => [{ type: "Jobs", id: slug }],
    }),
    createCareerJob: builder.mutation({
      query: (body) => ({
        url: "/career/jobs",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Jobs"],
    }),
    updateCareerJob: builder.mutation({
      query: ({ slug, body }) => ({
        url: `/career/jobs/${slug}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Jobs"],
    }),
    setCareerJobPublished: builder.mutation({
      query: ({ slug, published }) => ({
        url: `/career/jobs/${slug}`,
        method: "PATCH",
        body: { published },
      }),
      invalidatesTags: ["Jobs"],
    }),
    deleteCareerJob: builder.mutation({
      query: (slug) => ({
        url: `/career/jobs/${slug}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Jobs"],
    }),
    getCareerApplications: builder.query({
      query: () => "/career/applications",
      providesTags: ["Applications"],
    }),
    updateCareerApplicationStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/career/applications/${id}`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Applications"],
    }),
    deleteCareerApplication: builder.mutation({
      query: (id) => ({
        url: `/career/applications/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Applications"],
    }),
    getCourses: builder.query({
      query: () => "/courses",
      providesTags: ["Courses"],
    }),
    getCourse: builder.query({
      query: (slug) => `/courses/${slug}`,
      providesTags: (_result, _err, slug) => [{ type: "Courses", id: slug }],
    }),
    createCourse: builder.mutation({
      query: (body) => ({
        url: "/courses",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Courses"],
    }),
    updateCourse: builder.mutation({
      query: ({ slug, body }) => ({
        url: `/courses/${slug}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Courses"],
    }),
    setCoursePublished: builder.mutation({
      query: ({ slug, published }) => ({
        url: `/courses/${slug}`,
        method: "PATCH",
        body: { published },
      }),
      invalidatesTags: ["Courses"],
    }),
    deleteCourse: builder.mutation({
      query: (slug) => ({
        url: `/courses/${slug}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Courses"],
    }),
    getCourseApplications: builder.query({
      query: () => "/courses/applications",
      providesTags: ["CourseApplications"],
    }),
    updateCourseApplicationStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/courses/applications/${id}`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["CourseApplications"],
    }),
    deleteCourseApplication: builder.mutation({
      query: (id) => ({
        url: `/courses/applications/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["CourseApplications"],
    }),
  }),
});

export const {
  useLoginMutation,
  useLogoutMutation,
  useGetMeQuery,
  useGetHomeContentQuery,
  useUpdateHomeContentMutation,
  useGetAboutContentQuery,
  useUpdateAboutContentMutation,
  useGetServicesContentQuery,
  useUpdateServicesContentMutation,
  useGetProductsContentQuery,
  useUpdateProductsContentMutation,
  useGetNavbarContentQuery,
  useUpdateNavbarContentMutation,
  useUploadFileMutation,
  useSubmitContactMutation,
  useGetSeoSettingsQuery,
  useUpdateSeoSettingsMutation,
  useGetBlogPostsQuery,
  useGetBlogPostQuery,
  useCreateBlogPostMutation,
  useUpdateBlogPostMutation,
  useDeleteBlogPostMutation,
  useGetContactContentQuery,
  useUpdateContactContentMutation,
  useGetContactQueriesQuery,
  useUpdateContactQueryMutation,
  useDeleteContactQueryMutation,
  useGetCareerJobsQuery,
  useGetCareerJobQuery,
  useCreateCareerJobMutation,
  useUpdateCareerJobMutation,
  useSetCareerJobPublishedMutation,
  useDeleteCareerJobMutation,
  useGetCareerApplicationsQuery,
  useUpdateCareerApplicationStatusMutation,
  useDeleteCareerApplicationMutation,
  useGetCoursesQuery,
  useGetCourseQuery,
  useCreateCourseMutation,
  useUpdateCourseMutation,
  useSetCoursePublishedMutation,
  useDeleteCourseMutation,
  useGetCourseApplicationsQuery,
  useUpdateCourseApplicationStatusMutation,
  useDeleteCourseApplicationMutation,
} = technazApi;
