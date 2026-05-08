import { ApiProperty } from "@nestjs/swagger";
import { IsString, MinLength } from "class-validator";

export class CreateDesignationDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  title: string;
}
