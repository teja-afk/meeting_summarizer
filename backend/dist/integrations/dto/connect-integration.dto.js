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
exports.ConnectIntegrationDto = exports.IntegrationPlatform = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
var IntegrationPlatform;
(function (IntegrationPlatform) {
    IntegrationPlatform["ZOOM"] = "zoom";
    IntegrationPlatform["TEAMS"] = "teams";
    IntegrationPlatform["GOOGLE_MEET"] = "google_meet";
    IntegrationPlatform["SALESFORCE"] = "salesforce";
    IntegrationPlatform["ASANA"] = "asana";
    IntegrationPlatform["SLACK"] = "slack";
    IntegrationPlatform["JIRA"] = "jira";
    IntegrationPlatform["HUBSPOT"] = "hubspot";
})(IntegrationPlatform || (exports.IntegrationPlatform = IntegrationPlatform = {}));
class ConnectIntegrationDto {
}
exports.ConnectIntegrationDto = ConnectIntegrationDto;
__decorate([
    (0, swagger_1.ApiProperty)({ enum: IntegrationPlatform, description: 'Platform to connect' }),
    (0, class_validator_1.IsEnum)(IntegrationPlatform),
    __metadata("design:type", String)
], ConnectIntegrationDto.prototype, "platform", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'OAuth code or access token', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ConnectIntegrationDto.prototype, "code", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Access token for direct connection', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ConnectIntegrationDto.prototype, "accessToken", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Additional configuration data', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], ConnectIntegrationDto.prototype, "config", void 0);
//# sourceMappingURL=connect-integration.dto.js.map