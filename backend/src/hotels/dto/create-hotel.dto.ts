import { IsString, IsNotEmpty, IsInt, Min, Max } from 'class-validator';

export class CreateHotelDto {
  @IsString()
  @IsNotEmpty()
  city!: string;

  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  country!: string;
  
  @IsInt()
  @Min(1)
  @Max(5)
  stars!: number;
}