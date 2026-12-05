// Copyright 2025 Poiema Ministries. All Rights Reserved.

import { type SchemaTypeDefinition } from 'sanity';
import { coreValueType } from './coreValueType';
import { sermonType } from './sermonType';
import { bulletinType } from './bulletinType';
import { announcementType } from './announcementType';
import { upcomingEventType } from './upcomingEventType';
import { eventRegistrationType } from './eventRegistrationType';
import { teamMemberType } from './teamMemberType';
import { retreatType } from './retreatType';
import { pastorType } from './pastorType';
import { homePageType } from './homePageType';
import { bibleStudyType } from './bibleStudyType';
import { serviceType } from './serviceType';
import { servicesPageType } from './servicesPageType';
import { offeringPageType } from './offeringPageType';

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [
    homePageType,
    coreValueType,
    sermonType,
    bulletinType,
    announcementType,
    upcomingEventType,
    eventRegistrationType,
    teamMemberType,
    retreatType,
    pastorType,
    bibleStudyType,
    serviceType,
    servicesPageType,
    offeringPageType,
  ],
};
