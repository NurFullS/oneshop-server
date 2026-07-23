import { IsEmail, IsString, MinLength } from "class-validator"

export class LoginDto {
    @IsEmail()
    email!: string

    @MinLength(6, { message: "Пароль не должен быть не меньше 6 слов" })
    password!: string
}