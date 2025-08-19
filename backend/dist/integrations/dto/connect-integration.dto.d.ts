export declare enum IntegrationPlatform {
    ZOOM = "zoom",
    TEAMS = "teams",
    GOOGLE_MEET = "google_meet",
    SALESFORCE = "salesforce",
    ASANA = "asana",
    SLACK = "slack",
    JIRA = "jira",
    HUBSPOT = "hubspot"
}
export declare class ConnectIntegrationDto {
    platform: IntegrationPlatform;
    code?: string;
    accessToken?: string;
    config?: Record<string, any>;
}
