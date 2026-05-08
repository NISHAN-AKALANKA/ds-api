import { ApiProperty } from "@nestjs/swagger";
import { IsIn, IsOptional, IsString } from "class-validator";

export type UserTaskStatus = "delivered" | "viewed" | "approved";

export class UpdateUserTaskStatDto {
  @ApiProperty({ enum: ["delivered", "viewed", "approved"], required: false })
  @IsOptional()
  @IsIn(["delivered", "viewed", "approved"])
  status?: UserTaskStatus;

  @ApiProperty({ required: false, nullable: true })
  @IsOptional()
  @IsString()
  comment?: string | null;
}
