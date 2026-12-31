/* GN Platform boundary: local-first with a centrally configurable account policy.
 * Default is optional accounts. In mandatory mode, only the future GN backend
 * can enforce access after validating a Medusa session server-side.
 */
(function(global){
"use strict";
var config=global.GN_PLATFORM_CONFIG||{};
function accountPolicy(){
 var required=config.accountRequired===true;
 return Object.freeze({accountRequired:required,mode:required?"required":"optional",
  guestAccess:!required,identityProvider:"Medusa",
  enforcement:"server-side-when-authentication-is-connected",
  message:required?"Voor deze omgeving is een account vereist.":"Een account is niet verplicht; je kunt GN Golf Performance Lab zelfstandig gebruiken."});
}
function getAccountContext(){
 return Object.freeze({mode:"local",provider:"local",status:"guest",customerId:null,
  apiConfigured:!!(config.apiBaseUrl&&config.identityEndpoint),
  message:"Lokale testomgeving: er is nog geen Medusa-account gekoppeld."});
}
function getIntegrationContract(){
 return Object.freeze({identityProvider:"Medusa",identityResolution:"server-verified",
  identityEndpoint:"/gn/v1/me",dataApiPrefix:"/gn/v1",
  credentialTransport:"secure-session-cookie",clientSuppliedCustomerIdAllowed:false,
  accountPolicyEndpoint:"/gn/v1/config/access"});
}
global.GNPlatform={version:"1.1.0",accountPolicy:accountPolicy,
 getAccountContext:getAccountContext,getIntegrationContract:getIntegrationContract};
})(window);
