export interface Category{
  id : number;
  name : string;
  color? : string;
}

export interface CategoryTotalDto{
  categoryId : number;
  total : number;
  categoryName? : string;
}
