"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DisconnectIntegrationDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
const connect_integration_dto_1 = require("./connect-integration.dto");
class DisconnectIntegrationDto {
}
exports.DisconnectIntegrationDto = DisconnectIntegrationDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: connect_integration_dto_1.IntegrationPlatform, description: 'Platform to disconnect' }),
    (0, class_validator_1.IsEnum)(connect_integration_dto_1.IntegrationPlatform),
    __metadata("design:type", String)
], DisconnectIntegrationDto.prototype, "platform", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Reason for disconnection', required: false }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], DisconnectIntegrationDto.prototype, "reason", void 0);
//# sourceMappingURL=disconnect-integration.dto.js.map