import {
    Body,
    Controller,
    Get,
    Inject,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    Query,
    Req,
    UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { firstValueFrom } from 'rxjs';
import {
    CreateEmployeeDto,
    JwtPayload,
    Role,
    ToggleEmployeeStatusDto,
    UpdateEmployeeDto,
} from '@app/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@ApiTags('Employees (HRD Only)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.HRD)
@Controller('employees')
export class EmployeesController {
    constructor(
        @Inject('EMPLOYEE_SERVICE') private readonly employeeClient: ClientProxy,
    ) { }

    @Get()
    findAll(
        @Query('search') search?: string,
        @Query('isActive') isActive?: string,
    ) {
        return firstValueFrom(
            this.employeeClient.send(
                { cmd: 'employee.find_all' },
                { search, isActive },
            ),
        );
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return firstValueFrom(
            this.employeeClient.send({ cmd: 'employee.find_one' }, id),
        );
    }

    @Post()
    create(@Body() dto: CreateEmployeeDto) {
        return firstValueFrom(
            this.employeeClient.send({ cmd: 'employee.create' }, dto),
        );
    }

    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateEmployeeDto,
    ) {
        return firstValueFrom(
            this.employeeClient.send({ cmd: 'employee.update' }, { id, dto }),
        );
    }

    @Patch(':id/status')
    toggleStatus(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: ToggleEmployeeStatusDto,
        @Req() req: { user: JwtPayload },
    ) {
        return firstValueFrom(
            this.employeeClient.send(
                { cmd: 'employee.toggle_status' },
                { id, isActive: dto.isActive, currentUserId: req.user.sub },
            ),
        );
    }
}