import {
    BadRequestException,
    Body,
    Controller,
    Get,
    Inject,
    Post,
    Query,
    Req,
    UploadedFile,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { firstValueFrom } from 'rxjs';
import { JwtPayload } from '@app/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { attendanceMulterOptions } from '../common/multer.config';

@ApiTags('Attendance')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('attendance')
export class AttendanceController {
    constructor(
        @Inject('ATTENDANCE_SERVICE') private readonly attendanceClient: ClientProxy,
    ) { }

    @Get('today')
    getToday(@Req() req: { user: JwtPayload }) {
        return firstValueFrom(
            this.attendanceClient.send({ cmd: 'attendance.get_today' }, req.user.sub),
        );
    }

    @Get('history')
    getHistory(
        @Req() req: { user: JwtPayload },
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
    ) {
        return firstValueFrom(
            this.attendanceClient.send(
                { cmd: 'attendance.get_history_by_employee' },
                { employeeId: req.user.sub, startDate, endDate },
            ),
        );
    }

    @Post('check-in')
    @ApiConsumes('multipart/form-data')
    @UseInterceptors(FileInterceptor('photo', attendanceMulterOptions))
    checkIn(
        @Req() req: { user: JwtPayload },
        @UploadedFile() file: Express.Multer.File,
        @Body('notes') notes?: string,
    ) {
        if (!file) {
            throw new BadRequestException('Foto bukti WFH wajib diupload saat Check-In');
        }

        return firstValueFrom(
            this.attendanceClient.send(
                { cmd: 'attendance.check_in' },
                {
                    employeeId: req.user.sub,
                    photoUrl: `/uploads/${file.filename}`,
                    notes,
                },
            ),
        );
    }

    @Post('check-out')
    @ApiConsumes('multipart/form-data')
    @UseInterceptors(FileInterceptor('photo', attendanceMulterOptions))
    checkOut(
        @Req() req: { user: JwtPayload },
        @UploadedFile() file?: Express.Multer.File,
        @Body('notes') notes?: string,
    ) {
        return firstValueFrom(
            this.attendanceClient.send(
                { cmd: 'attendance.check_out' },
                {
                    employeeId: req.user.sub,
                    photoUrl: file ? `/uploads/${file.filename}` : undefined,
                    notes,
                },
            ),
        );
    }
}