/* GN Platform boundary: local-first now, Medusa-backed account identity later.
 * The future GN backend, not this browser module, must validate Medusa sessions
 * and derive the customer ID. No client-supplied identity is trusted here.
 */
(function(global){
"use strict";
var config=global.GN_PLATFORM_CONFIG||{};
function getAccountContext(){
 return Object.freeze({mode:"local",provider:"local",status:"guest",customerId:null,
  apiConfigured:!!(config.apiBaseUrl&&config.identityEndpoint),
  message:"Lokale testomgeving: er is nog geen Medusa-account gekoppeld."});
}
function getIntegrationContract(){
 return Object.freeze({identityProvider:"Medusa",identityResolution:"server-verified",
  identityEndpoint:"/gn/v1/me",dataApiPrefix:"/gn/v1",
  credentialTransport:"secure-session-cookie",clientSuppliedCustomerIdAllowed:false});
}
global.GNPlatform={version:"1.0.1",getAccountContext:getAccountContext,getIntegrationContract:getIntegrationContract};
})(window);
