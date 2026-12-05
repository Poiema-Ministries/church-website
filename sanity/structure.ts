// Copyright 2025 Poiema Ministries. All Rights Reserved.

import type { StructureResolver } from 'sanity/structure';

import { EventRegistrationsView } from './components/eventRegistrationsView';

// https://www.sanity.io/docs/structure-builder-cheat-sheet
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Home Page')
        .id('homePage')
        .child(
          S.document()
            .schemaType('homePage')
            .documentId('homePage')
            .title('Home Page'),
        ),
      S.listItem()
        .title('Online Offering')
        .id('offeringPage')
        .child(
          S.document()
            .schemaType('offeringPage')
            .documentId('offeringPage')
            .title('Online Offering'),
        ),
      S.listItem()
        .title('Services')
        .id('services')
        .child(
          S.list()
            .title('Services')
            .items([
              S.listItem()
                .title('Worship Services')
                .id('service')
                .child(
                  S.documentTypeList('service')
                    .title('Worship Services')
                    .defaultOrdering([{ field: 'order', direction: 'asc' }]),
                ),
              S.listItem()
                .title('Join Us')
                .id('servicesPage')
                .child(
                  S.document()
                    .schemaType('servicesPage')
                    .documentId('servicesPage')
                    .title('Join Us'),
                ),
            ]),
        ),
      S.listItem()
        .title('Pastor')
        .id('pastor')
        .child(
          S.document()
            .schemaType('pastor')
            .documentId('pastor')
            .title('Pastor'),
        ),
      S.listItem()
        .title('Bible Study')
        .id('bibleStudy')
        .child(
          S.document()
            .schemaType('bibleStudy')
            .documentId('bibleStudy')
            .title('Bible Study'),
        ),
      S.listItem()
        .title('Retreat')
        .id('retreat')
        .child(
          S.document()
            .schemaType('retreat')
            .documentId('retreat')
            .title('Retreat'),
        ),
      S.divider(),
      S.listItem()
        .title('Upcoming Events')
        .id('upcomingEvent')
        .child(
          S.documentTypeList('upcomingEvent')
            .title('Upcoming Events')
            .defaultOrdering([{ field: 'order', direction: 'asc' }])
            .child((documentId) =>
              S.document()
                .documentId(documentId)
                .schemaType('upcomingEvent')
                .views([
                  S.view.form().title('Event'),
                  S.view.component(EventRegistrationsView).title('Signups'),
                ]),
            ),
        ),
      S.listItem()
        .title('Event Signups')
        .id('eventRegistration')
        .child(
          S.documentTypeList('eventRegistration')
            .title('Event Signups')
            .defaultOrdering([{ field: 'submittedAt', direction: 'desc' }]),
        ),
      ...S.documentTypeListItems().filter(
        (listItem) =>
          listItem.getId() !== 'retreat' &&
          listItem.getId() !== 'pastor' &&
          listItem.getId() !== 'homePage' &&
          listItem.getId() !== 'bibleStudy' &&
          listItem.getId() !== 'service' &&
          listItem.getId() !== 'servicesPage' &&
          listItem.getId() !== 'offeringPage' &&
          listItem.getId() !== 'upcomingEvent' &&
          listItem.getId() !== 'eventRegistration',
      ),
    ]);
