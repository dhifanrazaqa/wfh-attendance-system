import {
    Body,
    Controller,
    Get,
    Inject,
    Post,
    Req,
    UseGuards,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ClientProxy } from '@nestjs/microservices';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { firstValueFrom } from 'rxjs';
import { JwtPayload } from '@app/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import { LoginDto } from './dto/login.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
    constructor(
        @Inject('EMPLOYEE_SERVICE') private readonly employeeClient: ClientProxy,
        private readonly jwtService: JwtService,
    ) { }

    @Post('login')
    async login(@Body() dto: LoginDto) {
        const user = await firstValueFrom(
            this.employeeClient.send({ cmd: 'auth.validate' }, dto),
        );

        const payload: JwtPayload = {
            sub: user.id,
            email: user.email,
            role: user.role,
            fullName: user.fullName,
        };

        return {
            accessToken: this.jwtService.sign(payload),
            user,
        };
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Get('profile')
    getProfile(@Req() req: { user: JwtPayload }) {
        return firstValueFrom(
            this.employeeClient.send({ cmd: 'employee.find_one' }, req.user.sub),
        );
    }
}