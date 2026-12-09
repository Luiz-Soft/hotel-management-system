import { IsNotEmpty, IsOptional, IsString, IsInt, Min, Max } from "class-validator";

export class UpdateHotelDto {
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    city?: string;

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    name?: string;
    
    @IsInt()
    @Min(1)
    @Max(5)
    @IsOptional()
    stars?: number;
    
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    country?: string;
}