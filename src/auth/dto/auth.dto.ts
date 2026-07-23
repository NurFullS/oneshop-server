import { IsEmail, IsString, MinLength } from "class-validator"

export class AuthDto {
    @IsEmail()
    email!: string

    @IsString()
    username!: string

    @IsString()
    phone!: string

    @MinLength(6, { message: "Пароль не должен быть не меньше 6 слов" })
    password!: string
}