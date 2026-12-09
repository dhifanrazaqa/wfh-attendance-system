import { Controller } from '@nestjs/common';
import { EmployeeServiceService } from './employee-service.service';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CreateEmployeeDto, UpdateEmployeeDto } from '@app/common';

@Controller()
export class EmployeeServiceController {
  constructor(private readonly employeeService: EmployeeServiceService) { }

  @MessagePattern({ cmd: 'auth.validate' })
  validateUser(@Payload() data: { email: string, password: string }) {
    return this.employeeService.validateUser(data.email, data.password);
  }

  @MessagePattern({ cmd: 'employee.find_all' })
  findAll(@Payload() query: { search?: string, isActive?: string }) {
    return this.employeeService.findAll(query);
  }

  @MessagePattern({ cmd: 'employee.find_one' })
  findOne(@Payload() id: number) {
    return this.employeeService.findOne(id);
  }

  @MessagePattern({ cmd: 'employee.find_by_ids' })
  findByIds(@Payload() ids: number[]) {
    return this.employeeService.findByIds(ids);
  }

  @MessagePattern({ cmd: 'employee.count_active' })
  countActive() {
    return this.employeeService.countActive();
  }

  @MessagePattern({ cmd: 'employee.create' })
  create(@Payload() dto: CreateEmployeeDto) {
    return this.employeeService.create(dto);
  }

  @MessagePattern({ cmd: 'employee.update' })
  update(@Payload() data: { id: number; dto: UpdateEmployeeDto }) {
    return this.employeeService.update(data.id, data.dto)
  }

  @MessagePattern({ cmd: 'employee.toggle_status' })
  toggleStatus(@Payload() data: { id: number, isActive: boolean, currentUserId: number }) {
    return this.employeeService.toggleStatus(
      data.id,
      data.isActive,
      data.currentUserId,
    )
  }
}
