export interface ApiResponse<T>{
    success: boolean,
    data: T,
    message?: string,
    errors: BaseError[]
}

export interface BaseError{
    propertyMessage?: string,
    errorMessage?: string
}