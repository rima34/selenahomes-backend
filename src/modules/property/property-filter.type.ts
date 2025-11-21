export interface IPropertyFilter {
  name?: string;
  status?: string;
  minPrice?: number;
  maxPrice?: number;
  minSizeArea?: number;
  maxSizeArea?: number;
  propertyTypes?: string[];
  beds?: number;
  bedsGt?: number;
  baths?: number;
  bathsGt?: number;
  completionDateFrom?: Date | string;
  completionDateTo?: Date | string;
}
