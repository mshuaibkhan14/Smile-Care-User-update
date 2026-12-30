import { asyncHandler } from '../utils/asyncHandler.js';
import * as catalogService from '../services/catalog.service.js';

// Controller mein koi logic nahi — sirf service call aur JSON response

export const getServices = asyncHandler(async (req, res) => {
  const services = await catalogService.getAllServices();
  res.status(200).json(services);
});

export const getServiceById = asyncHandler(async (req, res) => {
  const service = await catalogService.getServiceById(req.params.id);
  res.status(200).json(service);
});

export const getDentists = asyncHandler(async (req, res) => {
  const dentists = await catalogService.getAllDentists();
  res.status(200).json(dentists);
});

export const getTestimonials = asyncHandler(async (req, res) => {
  const testimonials = await catalogService.getAllTestimonials();
  res.status(200).json(testimonials);
});

export const createDentist = asyncHandler(async (req, res) => {
  const dentist = await catalogService.createDentist(req.body, req.file);
  res.status(201).json(dentist);
});

export const updateDentist = asyncHandler(async (req, res) => {
  const dentist = await catalogService.updateDentist(req.params.id, req.body, req.file);
  res.status(200).json(dentist);
});

export const deleteDentist = asyncHandler(async (req, res) => {
  const result = await catalogService.deleteDentist(req.params.id);
  res.status(200).json(result);
});
